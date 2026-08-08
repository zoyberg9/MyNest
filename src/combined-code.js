// article.application.ts
import { Injectable } from '@nestjs/common';
import { ArticleService } from './article.service';
import { CommentService } from '../comment/comment.service';
import { NotFoundException } from '@nestjs/common';
import { CreateCommentDto } from '../comment/comment.dto';

@Injectable()
export class ArticleApplication {
  constructor(
    private readonly articleService: ArticleService,
    private readonly commentService: CommentService,
  ) {}

  deleteArticle(id: string): void {
    const article = this.articleService.getArticle(id);
    if (!article) {
      throw new NotFoundException();
    }
    this.commentService.deleteArticlesComments(id);
    this.articleService.deleteArticle(id);
  }
}

// article.controller.ts
import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    Param,
    ParseUUIDPipe,
    Patch,
    Post,
    Req,
    UseGuards,
} from '@nestjs/common';
import { AuthGuard, OwnerGuard } from '../auth/auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { UserRole } from '../user/user.interfaces';
import { ArticleApplication } from './article.application';
import { CreateArticleDto, UpdateArticleDto } from './article.dto';
import { ArticleService } from './article.service';

@Controller('article')
export class ArticleController {
  constructor(
    private readonly service: ArticleService,
    private readonly application: ArticleApplication,
  ) {}

  @Post()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  create(@Req() req, @Body() dto: CreateArticleDto) {
    return this.service.createArticle(req.user.id, dto);
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.getArticle(id);
  }

  @Get()
  @UseGuards(AuthGuard)
  getAll() {
    return this.service.getAllArticles();
  }

  @Patch(':id')
  @UseGuards(AuthGuard, RolesGuard, OwnerGuard)
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateArticleDto,
  ) {
    return this.service.updateArticle(id, dto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard, RolesGuard, OwnerGuard)
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @HttpCode(204)
  delete(@Param('id', ParseUUIDPipe) id: string) {
    this.application.deleteArticle(id);
  }
}

// article.dto.ts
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

// article.interfaces.ts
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
  categoryId?: CategoryType;
};

// article.module.ts
import { Module, forwardRef } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CommentModule } from '../comment/comment.module';
import { ArticleController } from './article.controller';
import { ArticleRepository } from './article.repository';
import { ArticleService } from './article.service';
import { ArticleApplication } from './article.application';
import { UserModule } from '../user/user.module';

@Module({
  imports: [CommentModule,  UserModule],
  controllers: [ArticleController],
  providers: [ArticleService, ArticleRepository, ArticleApplication],
  exports: [ArticleService],
})
export class ArticleModule {}

// article.repository.ts
import { Article, ArticleUpdate } from './article.interfaces';
import { Injectable } from '@nestjs/common';

@Injectable()
export class ArticleRepository {
  private readonly articles = new Map<string, Article>();

  create(article: Article): Article {
    this.articles.set(article.id, article);
    return article;
  }

  findById(id: string): Article | undefined {
    return this.articles.get(id);
  }
  findAll(): Article[] {
    return [...this.articles.values()];
  }
  update(article: Article, update: ArticleUpdate): Article | undefined {
    Object.assign(article, update);
    article.updatedAt = Date.now();

    return article;
  }

  delete(id: string): void {
    this.articles.delete(id);
  }

  nullifyAuthor(userId: string): void {
    for (const article of this.articles.values()) {
      if (article.authorId === userId) {
        article.authorId = null;
        article.updatedAt = Date.now();
      }
    }
  }

  nullifyCategory(categoryName: string): void {
    for (const article of this.articles.values()) {
      if (article.categoryName === categoryName) {
        article.categoryName = null;
        article.updatedAt = Date.now();
      }
    }
  }
}

// article.service.ts
import {
    Injectable,
    NotFoundException
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CommentService } from '../comment/comment.service';
import { CreateArticleDto } from './article.dto';
import { Article, ArticleUpdate } from './article.interfaces';
import { ArticleRepository } from './article.repository';

@Injectable()
export class ArticleService {
  constructor(
    private readonly articleRepository: ArticleRepository
  ) {}
  createArticle(authorId: string, articleData: CreateArticleDto): Article {
    const article: Article = {
      id: randomUUID(),
      title: articleData.title,
      content: articleData.content,
      status: 'published',
      authorId,
      categoryName: articleData.categoryName,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    return this.articleRepository.create(article);
  }
  getArticle(id: string) {
    const article = this.articleRepository.findById(id);
    if (!article) {
      throw new NotFoundException();
    }
    return article;
  }
  getAllArticles() {
    return this.articleRepository.findAll();
  }

  updateArticle(id: string, update: ArticleUpdate) {
    const article = this.articleRepository.findById(id);
    if (!article) {
      throw new NotFoundException();
    }
    this.articleRepository.update(article, update);
    return article;
  }

  deleteArticle(id: string): void {
    this.articleRepository.delete(id);
  }

  nullifyAuthor(userId: string): void {
    this.articleRepository.nullifyAuthor(userId);
  }

  nullifyCategory(categoryName: string): void {
    this.articleRepository.nullifyCategory(categoryName);
  }
}

// auth.guard.ts
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { UserService } from '../user/user.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly users: UserService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();

    const userId = request.headers['x-user-id'];

    if (typeof userId !== 'string') {
      throw new UnauthorizedException('Missing X-User-Id header');
    }

    const user = this.users.getUser(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    request.user = {
      id: user.id,
      role: user.role,
    };

    return true;
  }
}

@Injectable()
export class OwnerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();

    const authenticatedUser = request.user; // from AuthGuard
    const routeId = request.params.id;

    if (authenticatedUser.id !== routeId) {
      throw new ForbiddenException();
    }

    return true;
  }
}

// auth.module.ts
import { Module, forwardRef } from '@nestjs/common';
import { UserModule } from '../user/user.module';
import { AuthGuard } from './auth.guard'
import { OwnerGuard } from './auth.guard';
import { RolesGuard } from './roles.guard';

@Module({
  imports: [UserModule],
  providers: [
    AuthGuard,
    OwnerGuard,
    RolesGuard,
  ],
  exports: [
    AuthGuard,
    OwnerGuard,
    RolesGuard,
  ],
})
export class AuthModule {}
// roles.decorator.ts
import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../user/user.interfaces';

export const ROLES_KEY = 'roles';

export const Roles = (...roles: UserRole[]) =>
  SetMetadata(ROLES_KEY, roles);
// roles.guard.ts
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';
import { UserRole } from '../user/user.interfaces';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [
        context.getHandler(),
        context.getClass(),
      ],
    );

    if (!requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!requiredRoles.includes(user.role)) {
      throw new ForbiddenException();
    }

    return true;
  }
}
// comment.controller.ts
import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    Param,
    ParseUUIDPipe,
    Post,
    Query,
    Req,
    UseGuards
} from '@nestjs/common';
import { AuthGuard, OwnerGuard } from '../auth/auth.guard';
import { CreateCommentDto } from './comment.dto';
import { CommentService } from './comment.service';

@Controller('comment')
export class CommentController {
  constructor(private readonly service: CommentService) {}

  @Post()
  @UseGuards(AuthGuard)
  create(@Req() req, @Body() dto: CreateCommentDto) {
    return this.service.createComment(req.user.id, dto);
  }

  @Get()
  @UseGuards(AuthGuard)
  getAll(@Query('articleId', ParseUUIDPipe) articleId: string,) {
    return this.service.getAllCommentsByArticleId(articleId);
  }

  @Delete(':id')
  @UseGuards(AuthGuard, OwnerGuard)
  @HttpCode(204)
  delete(@Param('id', ParseUUIDPipe) id: string) {
    this.service.deleteComment(id);
  }
}

// comment.dto.ts
import { IsString, isUUID, IsUUID, Length } from 'class-validator';

export class CreateCommentDto {

  @IsUUID('4')
  authorId!: string;
    
  @IsUUID('4')
  articleId!: string;

  @IsString()
  @Length(1, 1000)
  content!: string;
}



// comment.interfaces.ts
export interface Comment {
  id: string; // uuid v4
  content: string;
  articleId: string; // refers to Article
  authorId: string | null; // refers to User
  createdAt: number; // timestamp of creation
}

export interface CreateComment {
  content: string;
  articleId: string;
}

// comment.module.ts
import { Module, forwardRef } from '@nestjs/common';
import { ArticleModule } from '../article/article.module';
import { UserModule } from '../user/user.module';
import { CommentController } from './comment.controller';
import { CommentRepository } from './comment.repository';
import { CommentService } from './comment.service';
@Module({
  imports: [forwardRef(() => UserModule), forwardRef(() => ArticleModule)],
  controllers: [CommentController],
  providers: [CommentService, CommentRepository],
  exports: [CommentService],
})
export class CommentModule {}

// comment.repository.ts
import { Injectable } from '@nestjs/common';
import { Comment } from './comment.interfaces';

@Injectable()
export class CommentRepository {
  private readonly comments = new Map<string, Comment>();

  create(comment: Comment): Comment {
    this.comments.set(comment.id, comment);
    return comment;
  }

  findById(id: string): Comment | undefined {
    return this.comments.get(id);
  }

  findByArticleId(articleId: string): Comment[] {
    return [...this.comments.values()].filter(
      (comment) => comment.articleId === articleId,
    );
  }

  delete(id: string): void {
    this.comments.delete(id);
  }

  removeDeletedAuthorComments(authorId: string): void {
    for (const comment of this.comments.values()) {
      if (comment.authorId === authorId) {
        this.comments.delete(comment.id);
      }
    }
  }

  removeDeletedArticlesComments(articleId: string): void {
    for (const comment of this.comments.values()) {
      if (comment.articleId === articleId) {
        this.comments.delete(comment.id);
      }
    }
  }
}

// comment.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Comment, CreateComment } from './comment.interfaces';
import { CommentRepository } from './comment.repository';
import { ArticleService } from '../article/article.service';

@Injectable()
export class CommentService {
    constructor(
        private readonly commentRepository: CommentRepository,
        private readonly articleService: ArticleService
    ) {}
    
    createComment(authorId: string, commentData: CreateComment): Comment {
        const article = this.articleService.getArticle(commentData.articleId);
        if (!article) {
            throw new NotFoundException();
        }
        const comment = {
            id: randomUUID(),
            content: commentData.content,
            authorId,
            articleId: commentData.articleId,
            createdAt: Date.now(),
        }

      return this.commentRepository.create(comment);
    }

    getAllCommentsByArticleId(articleId: string): Comment[] {
        const article = this.articleService.getArticle(articleId);
        if (!article) {
            throw new NotFoundException();
        }
        return this.commentRepository.findByArticleId(articleId);
    }

    deleteComment(id: string): void {
        const comment = this.commentRepository.findById(id);
        if (!comment) {
            throw new NotFoundException();
        }
        this.commentRepository.delete(id);
    }

    deleteAuthorsComments(userId: string): void {
        this.commentRepository.removeDeletedAuthorComments(userId);
    }

    deleteArticlesComments(articleId: string): void {
        this.commentRepository.removeDeletedArticlesComments(articleId);
    }

}
// user.controller.ts
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, OwnerGuard } from '../auth/auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { UserRole } from './user.interfaces';
import { CreateUserDto, UpdatePasswordDto } from './user.dto';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
  constructor(private readonly service: UserService) {}

  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.service.createUser(dto);
  }

  @Get()
  @UseGuards(AuthGuard)
  getAll() {
    return this.service.getAllUsers();
  }

  @Get(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.getUser(id);
  }

  @Put(':id')
  @UseGuards(AuthGuard, OwnerGuard)
  updatePassword(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePasswordDto,
  ) {
    return this.service.updatePassword(id, dto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(204)
  delete(@Param('id', ParseUUIDPipe) id: string): void {
    this.service.deleteUser(id);
  }
}
// user.dto.ts
import {
    IsEnum,
    IsOptional,
    IsString,
    Length
} from 'class-validator';
import { UserRole } from './user.interfaces';

export class CreateUserDto {
  @IsString()
  @Length(5, 20, { message: 'Login must be between 5 and 20 characters' })
  login!: string;

  @IsString()
  @Length(5, 20, { message: 'Password must be between 5 and 20 characters' })
  password!: string;

  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}

export class UpdatePasswordDto {
  @IsString()
  @Length(5, 20, { message: 'Login must be between 5 and 20 characters' })
  oldPassword!: string;

  @IsString()
  @Length(5, 20, { message: 'Login must be between 5 and 20 characters' })
  newPassword!: string;
}

// user.integration.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { UserRepository } from './user.repository';
import { ArticleService } from '../article/article.service';
import { CommentService } from '../comment/comment.service';
import { UserRole } from './user.interfaces';

describe('User Integration', () => {
  let controller: UserController;

  const articleService = {
    nullifyAuthor: jest.fn(),
  };

  const commentService = {
    deleteAuthorsComments: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        UserService,
        UserRepository,
        {
          provide: ArticleService,
          useValue: articleService,
        },
        {
          provide: CommentService,
          useValue: commentService,
        },
      ],
    }).compile();

    controller = module.get(UserController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('creates a user', async () => {
    const user = await controller.create({
      login: 'john',
      password: 'secret',
      role: UserRole.ADMIN,
    });

    expect(user.login).toBe('john');
    expect(user.password).not.toBe('secret');
  });

  it('throws ConflictException for duplicate login', async () => {
    await controller.create({
      login: 'john',
      password: '123456',
    });

    await expect(
      controller.create({
        login: 'john',
        password: 'abcdef',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('returns created user', async () => {
    const created = await controller.create({
      login: 'john',
      password: '123456',
    });

    const user = controller.get(created.id);

    expect(user.id).toBe(created.id);
    expect(user.login).toBe('john');
    expect(user).not.toHaveProperty('password');
  });

  it('throws NotFoundException', () => {
    expect(() =>
      controller.get('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
    ).toThrow(NotFoundException);
  });

  it('returns all users', async () => {
    await controller.create({
      login: 'john',
      password: '111111',
    });

    await controller.create({
      login: 'alice',
      password: '222222',
    });

    const users = controller.getAll();

    expect(users).toHaveLength(2);
  });

  it('deletes user', async () => {
    const created = await controller.create({
      login: 'john',
      password: '123456',
    });

    controller.delete(created.id);

    expect(articleService.nullifyAuthor).toHaveBeenCalledWith(created.id);

    expect(commentService.deleteAuthorsComments).toHaveBeenCalledWith(
      created.id,
    );

    expect(() => controller.get(created.id)).toThrow(NotFoundException);
  });
});
// user.interfaces.ts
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
// user.module.ts
import { Module, forwardRef } from '@nestjs/common';
import { ArticleModule } from '../article/article.module';
import { CommentModule } from '../comment/comment.module';
import { UserController } from './user.controller';
import { UserRepository } from './user.repository';
import { UserService } from './user.service';

@Module({
  imports: [forwardRef(() => ArticleModule), forwardRef(() => CommentModule)],
  controllers: [UserController],
  providers: [UserService, UserRepository],
  exports: [UserService],
})
export class UserModule {}

// user.repository.ts
import { Injectable } from '@nestjs/common';
import { User } from './user.interfaces';

@Injectable()
export class UserRepository {
  private readonly users = new Map<string, User>();

  create(user: User): User {
    this.users.set(user.id, user);
    return user;
  }

  findById(id: string): User | undefined {
    return this.users.get(id);
  }

  findByLogin(login: string): User | undefined {
    for (const user of this.users.values()) {
      if (user.login === login) {
        return user;
      }
    }

    return undefined;
  }

  findAll(): User[] {
    return [...this.users.values()];
  }

  updatePassword(user: User, password: string): User {
    user.password = password;
    user.updatedAt = Date.now();
    return user;
  }

  delete(id: string): void {
    this.users.delete(id);
  }
}
// user.service.spec.ts
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

import { UserService } from './user.service';
import { UserRepository } from './user.repository';
import { ArticleService } from '../article/article.service';
import { CommentService } from '../comment/comment.service';
import { UserRole } from './user.interfaces';

import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');

describe('UserService Unit Test', () => {
  let service: UserService;

  let userRepository: jest.Mocked<UserRepository>;

  const articleService = {
    nullifyAuthor: jest.fn(),
  };

  const commentService = {
    deleteAuthorsComments: jest.fn(),
  };


  beforeEach(() => {
    userRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByLogin: jest.fn(),
      findAll: jest.fn(),
      updatePassword: jest.fn(),
      delete: jest.fn(),
    } as any;


    service = new UserService(
      userRepository,
      articleService as ArticleService,
      commentService as CommentService,
    );

    jest.clearAllMocks();
  });


  describe('createUser', () => {

    it('creates a user', async () => {

      userRepository.findByLogin.mockReturnValue(undefined);

      (bcrypt.hash as jest.Mock)
        .mockResolvedValue('hashed-password');


      userRepository.create.mockImplementation(user => user);


      const result = await service.createUser({
        login: 'john',
        password: '123456',
        role: UserRole.ADMIN,
      });


      expect(result.login)
        .toBe('john');

      expect(result.password)
        .toBe('hashed-password');


      expect(userRepository.create)
        .toHaveBeenCalled();
    });



    it('throws ConflictException when login exists', async () => {

      userRepository.findByLogin.mockReturnValue({
        id: '1',
        login: 'john',
      } as any);


      await expect(
        service.createUser({
          login: 'john',
          password: '123456',
        }),
      )
      .rejects
      .toThrow(ConflictException);
    });

  });



  describe('getUser', () => {


    it('returns user without password', () => {

      userRepository.findById.mockReturnValue({
        id: '1',
        login: 'john',
        password: 'secret',
      } as any);



      const result = service.getUser('1');


      expect(result)
        .not
        .toHaveProperty('password');


      expect(result?.login)
        .toBe('john');
    });



    it('throws NotFoundException if user missing', () => {

      userRepository.findById.mockReturnValue(undefined);


      expect(() =>
        service.getUser('1')
      )
      .toThrow(NotFoundException);

    });

  });



  describe('updatePassword', () => {


    it('updates password with correct old password', async () => {


      userRepository.findById.mockReturnValue({
        id: '1',
        password: 'old-hash',
      } as any);



      (bcrypt.compare as jest.Mock)
        .mockResolvedValue(true);



      (bcrypt.hash as jest.Mock)
        .mockResolvedValue('new-hash');



      userRepository.updatePassword
        .mockImplementation(
          (user, password) => ({
            ...user,
            password,
          } as any),
        );



      const result =
        await service.updatePassword(
          '1',
          {
            oldPassword: 'old',
            newPassword: 'new',
          },
        );



      expect(result.password)
        .toBe('new-hash');


      expect(userRepository.updatePassword)
        .toHaveBeenCalled();

    });



    it('throws ForbiddenException for wrong old password', async () => {


      userRepository.findById.mockReturnValue({
        id: '1',
        password: 'old-hash',
      } as any);



      (bcrypt.compare as jest.Mock)
        .mockResolvedValue(false);



      await expect(
        service.updatePassword(
          '1',
          {
            oldPassword: 'wrong',
            newPassword: 'new',
          },
        ),
      )
      .rejects
      .toThrow(ForbiddenException);

    });


  });



  describe('deleteUser', () => {


    it('deletes user and cleans relations', () => {


      userRepository.findById.mockReturnValue({
        id: '1',
      } as any);



      service.deleteUser('1');



      expect(articleService.nullifyAuthor)
        .toHaveBeenCalledWith('1');



      expect(commentService.deleteAuthorsComments)
        .toHaveBeenCalledWith('1');



      expect(userRepository.delete)
        .toHaveBeenCalledWith('1');

    });



    it('throws NotFoundException when deleting missing user', () => {


      userRepository.findById.mockReturnValue(undefined);



      expect(() =>
        service.deleteUser('1')
      )
      .toThrow(NotFoundException);

    });

  });

});
// user.service.ts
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

  async createUser(dto: CreateUserDto): Promise<User> {
    const existingUser = this.userRepository.findByLogin(dto.login);

    if (existingUser) {
      throw new ConflictException('Login already exists');
    }

    const now = Date.now();

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user: User = {
      id: randomUUID(),
      login: dto.login,
      password: hashedPassword,
      role: dto.role ?? UserRole.VIEWER,
      createdAt: now,
      updatedAt: now,
    };

    return this.userRepository.create(user);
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


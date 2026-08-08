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
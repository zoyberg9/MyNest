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
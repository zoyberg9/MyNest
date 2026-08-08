import { NotFoundException } from '@nestjs/common';
import { ArticleService } from './article.service';
import { ArticleRepository } from './article.repository';
import { CreateArticleDto } from './article.dto';
import { Article } from './article.interfaces';

describe('ArticleService', () => {
  let service: ArticleService;
  let repository: jest.Mocked<ArticleRepository>;

  beforeEach(() => {
    repository = {
      create: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      nullifyAuthor: jest.fn(),
      nullifyCategory: jest.fn(),
    } as jest.Mocked<ArticleRepository>;

    service = new ArticleService(repository);
  });


  describe('createArticle', () => {
    it('should create and return article', () => {
      const dto: CreateArticleDto = {
        title: 'NestJS',
        content: 'Testing services',
        categoryName: 'backend',
      };

      const createdArticle = {
        id: 'uuid',
        title: 'NestJS',
        content: 'Testing services',
        status: 'published',
        authorId: 'author-1',
        categoryName: 'backend',
        createdAt: 123,
        updatedAt: 123,
      } as Article;


      repository.create.mockReturnValue(createdArticle);


      const result = service.createArticle('author-1', dto);


      expect(repository.create).toHaveBeenCalled();

      expect(result).toEqual(createdArticle);
    });
  });



  describe('getArticle', () => {
    it('should return article when found', () => {
      const article = {
        id: '1',
        title: 'Test',
      } as Article;


      repository.findById.mockReturnValue(article);


      const result = service.getArticle('1');


      expect(repository.findById)
        .toHaveBeenCalledWith('1');

      expect(result)
        .toEqual(article);
    });



    it('should throw NotFoundException when article does not exist', () => {
      repository.findById.mockReturnValue(undefined);


      expect(() =>
        service.getArticle('wrong-id')
      )
      .toThrow(NotFoundException);
    });
  });



  describe('getAllArticles', () => {
    it('should return all articles', () => {
      const articles = [
        { id: '1' },
        { id: '2' },
      ] as Article[];


      repository.findAll.mockReturnValue(articles);


      const result = service.getAllArticles();


      expect(repository.findAll)
        .toHaveBeenCalled();

      expect(result)
        .toEqual(articles);
    });
  });



  describe('updateArticle', () => {
    it('should update existing article', () => {
      const article = {
        id: '1',
        title: 'Old',
      } as Article;


      repository.findById.mockReturnValue(article);


      const update = {
        title: 'New',
      };


      repository.update.mockReturnValue({
        ...article,
        ...update,
      });


      const result = service.updateArticle(
        '1',
        update,
      );


      expect(repository.findById)
        .toHaveBeenCalledWith('1');


      expect(repository.update)
        .toHaveBeenCalledWith(article, update);


      expect(result)
        .toEqual(article);
    });



    it('should throw NotFoundException if article missing', () => {
      repository.findById.mockReturnValue(undefined);


      expect(() =>
        service.updateArticle('1', {
          title: 'New',
        })
      )
      .toThrow(NotFoundException);


      expect(repository.update)
        .not
        .toHaveBeenCalled();
    });
  });



  describe('deleteArticle', () => {
    it('should delete article', () => {
      service.deleteArticle('1');


      expect(repository.delete)
        .toHaveBeenCalledWith('1');
    });
  });



  describe('nullifyAuthor', () => {
    it('should delegate nullify author', () => {
      service.nullifyAuthor('author-1');


      expect(repository.nullifyAuthor)
        .toHaveBeenCalledWith('author-1');
    });
  });



  describe('nullifyCategory', () => {
    it('should delegate nullify category', () => {
      service.nullifyCategory('backend');


      expect(repository.nullifyCategory)
        .toHaveBeenCalledWith('backend');
    });
  });
});
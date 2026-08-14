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
  create(@Req () req, @Body() dto: CreateArticleDto) {
    const { id } = req.user;
    return this.service.createArticle(dto);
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

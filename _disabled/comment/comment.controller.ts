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

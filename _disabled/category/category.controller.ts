import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    Param,
    Patch,
    Post,
    UseGuards
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { UserRole } from '../user/user.interfaces';
import { CreateCategoryDto } from './category.dto';
import { CategoryType } from './category.interfaces';
import { CategoryService } from './category.service';

@Controller('categories')
export class CategoryController {
  constructor(private readonly service: CategoryService) {}

  @Post()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() category: CreateCategoryDto) {
    return this.service.createCategory(category);
  }

  @Get(':name')
  @UseGuards(AuthGuard)
  get(@Param('name') name: CategoryType) {
    return this.service.findCategoryByName(name);
  }

  @Get()
  @UseGuards(AuthGuard)
  getAll() {
    return this.service.findAllCategories();
  }

  @Patch(':name')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  update(
    @Param('name') name: CategoryType,
    @Body() category: CreateCategoryDto,
  ) {
    return this.service.updateCategory(name, category);
  }

  @Delete(':name')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(204)
  delete(@Param('name') name: CategoryType) {
    this.service.deleteCategory(name);
  }
}

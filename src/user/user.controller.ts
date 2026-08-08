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
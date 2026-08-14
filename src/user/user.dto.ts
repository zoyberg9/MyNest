import {
    IsEnum,
    IsOptional,
    IsString,
    Length
} from 'class-validator';
import { Role } from '@prisma/client';

export class CreateUserDto {
  @IsString()
  @Length(1, 20, { message: 'Login must be between 5 and 20 characters' })
  login!: string;

  @IsString()
  @Length(5, 20, { message: 'Password must be between 5 and 20 characters' })
  password!: string;

  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}

export class UpdatePasswordDto {
  @IsString()
  @Length(5, 20, { message: 'Login must be between 5 and 20 characters' })
  oldPassword!: string;

  @IsString()
  @Length(5, 20, { message: 'Login must be between 5 and 20 characters' })
  newPassword!: string;
}

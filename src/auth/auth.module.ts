import { Module } from '@nestjs/common';
import { UserModule } from '../user/user.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtTokenModule } from './jwt/jwt.module';
import { OwnerGuard } from './owner.guard';
import { RolesGuard } from './roles.guard';

@Module({
  imports: [
    JwtTokenModule,
    UserModule,
  ],

  controllers: [
    AuthController,
  ],

  providers: [
    AuthService,
    RolesGuard,
    OwnerGuard,
  ],

  exports: [
    AuthService,
    RolesGuard,
    OwnerGuard,
  ],
})
export class AuthModule {}
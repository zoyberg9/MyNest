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
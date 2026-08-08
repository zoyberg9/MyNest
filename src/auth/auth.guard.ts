import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { UserService } from '../user/user.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly users: UserService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();

    const userId = request.headers['x-user-id'];

    if (typeof userId !== 'string') {
      throw new UnauthorizedException('Missing X-User-Id header');
    }

    const user = this.users.getUser(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    request.user = {
      id: user.id,
      role: user.role,
    };

    return true;
  }
}

@Injectable()
export class OwnerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();

    const authenticatedUser = request.user; // from AuthGuard
    const routeId = request.params.id;

    if (authenticatedUser.id !== routeId) {
      throw new ForbiddenException();
    }

    return true;
  }
}

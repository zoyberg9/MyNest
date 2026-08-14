import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';

@Injectable()
export class OwnerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();

    const authenticatedUserId = request.user.userId;
    const targetUserId = request.params.id;

    if (authenticatedUserId !== targetUserId) {
      throw new ForbiddenException();
    }

    return true;
  }
}
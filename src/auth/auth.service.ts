import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtTokenService } from '../auth/jwt/jwt-token.service';
import { UserForPasswordValidation } from '../user/user.interfaces';
import { UserService } from '../user/user.service';
import { createHash, timingSafeEqual } from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtTokenService,
  ) {}
  async login(login: string, password: string) {
    const user = await this.validateUser(login, password);

    if (!user) throw new UnauthorizedException();

    const tokens = await this.jwtService.getTokens(user.id);
    await this.userService.addRefreshTokenToDb(user.id, tokens.refreshToken);
    return tokens;
  }

  async validateUser(
    login: string,
    password: string,
  ): Promise<UserForPasswordValidation> {
    const user = await this.userService.getUserForPasswordValidation(login);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException();
    }
    return user;
  }

  tokensMatch(token: string, storedHash: string): boolean {
    const incoming = Buffer.from(token);
    const stored = Buffer.from(storedHash);
    if (incoming.length !== stored.length) {
      return false;
    }
    return timingSafeEqual(incoming, stored);
  }

  async refreshTokens(userId: string, oldRefreshToken: string) {
    const user = await this.userService.getUserForRefreshToken(userId);
    if (!user?.hashedRefreshToken)
      throw new NotFoundException('User not found');
    const oldHash = createHash('sha256').update(oldRefreshToken).digest('hex');
    const matches = this.tokensMatch(oldHash, user.hashedRefreshToken);
    if (!matches) throw new ForbiddenException('Refresh token is invalid');

    const tokens = await this.jwtService.getTokens(user.id);

    const rotated = await this.userService.rotateRefreshTokenForAuth(
      user.id,
      oldHash,
      tokens.refreshToken,
    );

    if (!rotated) throw new UnauthorizedException('Security alert: Token reuse detected. Logging out all devices.');
    return tokens;
  }

  async logout(userId: string) {
    await this.userService.revokeAccessTokensAfterLogout(userId);
    await this.userService.addRefreshTokenToDb(userId, null);
  }
}
